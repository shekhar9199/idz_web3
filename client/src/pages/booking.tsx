import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function BookingPage() {
  const [, navigate] = useLocation();
  return (
    <div className="min-h-full bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-6">
      <button onClick={() => navigate("/dashboard")} className="absolute top-4 left-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
        <ArrowLeft className="w-5 h-5" />
      </button>
      <h1 className="text-xl font-bold mb-2">Booking</h1>
      <p className="text-gray-500 text-sm">Booking functionality coming soon.</p>
    </div>
  );
}
