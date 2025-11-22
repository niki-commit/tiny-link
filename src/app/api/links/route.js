import prisma from "@/lib/prisma";
import { isValidCode, generateCode } from "@/lib/codeUtils";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const rows = await prisma.link.findMany({
      orderBy: { createdAt: "desc" },
    });
    return new NextResponse(JSON.stringify(rows), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new NextResponse(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function POST(request) {
  const body = await request.json();
  const { url, customCode, title } = body;

  if (!url) {
    return new NextResponse(JSON.stringify({ error: "url required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // basic URL validation
  try {
    new URL(url);
  } catch (err) {
    return new NextResponse(JSON.stringify({ error: "invalid_url: " }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Validate title
  let trimmedTitle = null;
  if (typeof title === "string" && title.trim() !== "") {
    const trimmed = title.trim();
    if (trimmed.length > 100) {
      return new NextResponse(JSON.stringify({ error: "title_too_long" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    trimmedTitle = trimmed;
  } else {
    return new NextResponse(JSON.stringify({ error: "title required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  let code = null;
  if (customCode) {
    //for reserving /healthz route as required in task doc
    if (customCode === "healthz") {
      return new NextResponse(
        JSON.stringify({ error: "'healthz' is a reserved keyword" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
    if (!isValidCode(String(customCode))) {
      return new NextResponse(
        JSON.stringify({ error: "invalid_code_format" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
    code = String(customCode);
    try {
      const link = await prisma.link.create({
        data: { code, url, title: trimmedTitle },
      });
      return new NextResponse(
        JSON.stringify({
          code: link.code,
          shortUrl: `${process.env.NEXT_PUBLIC_BASE_URL.replace(/\/$/, "")}/${
            link.code
          }`,
          url: link.url,
        }),
        { status: 201, headers: { "Content-Type": "application/json" } }
      );
    } catch (err) {
      return new NextResponse(JSON.stringify({ error: "code_exists" }), {
        status: 409,
        headers: { "Content-Type": "application/json" },
      });
    }
  } else {
    let tries = 0; //Trying 3 times if generated code is also in db
    while (tries < 3) {
      tries++;
      code = generateCode();
      try {
        const link = await prisma.link.create({
          data: { code, url, title: trimmedTitle },
        });
        return new NextResponse(
          JSON.stringify({
            code: link.code,
            shortUrl: `${process.env.NEXT_PUBLIC_BASE_URL.replace(/\/$/, "")}/${
              link.code
            }`,
            url: link.url,
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        );
      } catch (err) {
        const msg = err?.message || "";
        if (
          msg.toLowerCase().includes("unique") ||
          msg.toLowerCase().includes("constraint")
        ) {
          continue; // try another code
        } else {
          return new NextResponse(JSON.stringify({ error: "db_error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      }
    }
    return new NextResponse(
      JSON.stringify({ error: "could_not_generate_unique_code" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
