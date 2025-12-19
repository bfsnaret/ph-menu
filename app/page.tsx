import { redirect } from 'next/navigation';

export default function Home() {
  // For now, redirect to a default table 1. 
  // In a real app, this could be a landing page with a QR scanner or table selection.
  redirect('/table/1');
}
