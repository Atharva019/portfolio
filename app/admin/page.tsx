import { currentOwner } from "@/lib/auth";
import { draft } from "@/lib/store";
import Login from "./Login";
import Studio from "./Studio";
import "./studio.css";

export const metadata = { title: "Portfolio studio", robots: { index: false, follow: false } };

export default async function Admin() {
  const email = await currentOwner();
  if (!email) {
    const configured = process.env.DATABASE_URL && (process.env.ADMIN_EMAIL || process.env.RECOVERY_EMAIL);
    return <Login client={configured ? process.env.GOOGLE_CLIENT_ID : undefined} />;
  }
  return <Studio email={email} initial={await draft()} />;
}
