import AppShell from "@/components/app/AppShell";

export default function CompanyLayout({ children }) {
  const navItems = [
    { label: "Dashboard", href: "/company/dashboard" },
    { label: "Create Load", href: "/company/create" },
    { label: "My Loads", href: "/company/loads" },
    { label: "Delivered History", href: "/company/delivered" },
  ];

  return (
    <AppShell roleLabel="Company" navItems={navItems}>
      {children}
    </AppShell>
  );
}
