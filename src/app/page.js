import LinksTable from "@/components/LinksTable";
import prisma from "@/lib/prisma";

export default async function Dashboard() {
  const initialLinks = await prisma.link.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      code: true,
      url: true,
      title: true,
      clicks: true,
      createdAt: true,
      lastClicked: true,
    },
  });
  // console.log(initialLinks[0].createdAt);
  return (
    <main className="pt-3 flex-1">
      {/* Links table — client component receives initial list */}
      <section className="bg-white rounded-lg shadow overflow-x-auto mb-3">
        <LinksTable initialLinks={initialLinks} />
      </section>
    </main>
  );
}
