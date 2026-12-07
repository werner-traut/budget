import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { apiAmount, apiDate } from "@/lib/api/schemas";
import {
  getTodayInUTC,
  normalizeDateInput,
  parseDateStringToUTC,
} from "@/lib/utils/date";
import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = 'nodejs';

// Input validation schema
const dailyBalanceSchema = z.object({
  balance: apiAmount.min(0, "Balance must be positive"),
  date: apiDate.optional(),
});

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const body = await req.json();
    const validated = dailyBalanceSchema.parse(body);

    const targetDate = validated.date
      ? parseDateStringToUTC(validated.date)
      : getTodayInUTC();

    const dailyBalance = await prisma.daily_balances.upsert({
      where: {
        user_id_date: {
          // Using the unique constraint
          user_id: session.user.id,
          date: targetDate,
        },
      },
      update: {
        balance: validated.balance,
        updated_at: new Date(),
      },
      create: {
        user_id: session.user.id,
        balance: validated.balance,
        date: targetDate,
      },
      include: {
        users: true, // Include user data if needed
      },
    });

    return NextResponse.json(dailyBalance);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new NextResponse(
        JSON.stringify({ message: "Invalid input", errors: error.issues }),
        { status: 400 }
      );
    }

    console.error("Failed to save balance:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const url = new URL(req.url);
  const dateParam = url.searchParams.get("date");
  const date = dateParam && normalizeDateInput(dateParam);
  if (dateParam && !date) {
    return new NextResponse("date must be a valid date", { status: 400 });
  }

  try {
    if (date) {
      // Query for specific date
      const parsedDate = parseDateStringToUTC(date);

      const balance = await prisma.daily_balances.findUnique({
        where: {
          user_id_date: {
            user_id: session.user.id,
            date: parsedDate,
          },
        },
        include: {
          users: true,
        },
      });

      if (!balance) {
        return NextResponse.json({ balance: null });
      }

      return NextResponse.json(balance);
    } else {
      // Get most recent balance
      const balance = await prisma.daily_balances.findFirst({
        where: {
          user_id: session.user.id,
        },
        orderBy: {
          date: "desc",
        },
        include: {
          users: true,
        },
      });

      if (!balance) {
        return NextResponse.json({ balance: null });
      }

      return NextResponse.json(balance);
    }
  } catch (error) {
    console.error("Failed to fetch balance:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
