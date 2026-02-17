export default function Badge({ children, tone = "gray" }) {
  const styles = {
    gray: "bg-gray-100 text-gray-700",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
    yellow: "bg-yellow-100 text-yellow-700",
    blue: "bg-blue-100 text-blue-700",
  };

  return (
    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${styles[tone]}`}>
      {children}
    </span>
  );
}
