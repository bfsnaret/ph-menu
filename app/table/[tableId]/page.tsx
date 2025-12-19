import DigitalMenuApp from "@/components/digital-menu/DigitalMenuApp";

export default function TablePage({ params }: { params: { tableId: string } }) {
  // Pass the tableId to the DigitalMenuApp component
  return (
    <main>
      <DigitalMenuApp tableId={params.tableId} />
    </main>
  );
}
