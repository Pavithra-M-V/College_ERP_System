import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export default function Fees() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [amount, setAmount] = useState("");
  const [payments, setPayments] = useState([]);

  // ✅ Fetch students
  useEffect(() => {
    fetchStudents();
    fetchPayments();
  }, []);

  const fetchStudents = async () => {
    const { data } = await supabase.from("students").select("id, name");
    setStudents(data || []);
  };

  // ✅ Fetch recent payments
  const fetchPayments = async () => {
    const { data } = await supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);

    setPayments(data || []);
  };

  // ✅ Handle payment
  const handlePayment = async () => {
    if (!selectedStudent) {
      alert("Select student");
      return;
    }

    if (!amount) {
      alert("Enter amount");
      return;
    }

    const { error } = await supabase.from("payments").insert([
      {
        student_name: selectedStudent,
        amount: amount,
        payment_method: paymentMethod,
      },
    ]);

    if (error) {
      alert("Error saving payment");
      console.log(error);
    } else {
      alert("Payment Successful ✅");

      setAmount("");
      setSelectedStudent("");
      setPaymentMethod("Cash");

      fetchPayments(); // 🔥 refresh list
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Fee Collection</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* LEFT */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">Payment Counter</h3>

          {/* Student */}
          <label>Select Student</label>
          <select
            className="w-full border p-3 rounded mb-4"
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
          >
            <option value="">-- Select a student --</option>
            {students.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          {/* Amount */}
          <label>Amount</label>
          <input
            type="number"
            className="w-full border p-3 rounded mb-4"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          {/* Payment Method */}
          <label>Payment Method</label>
          <div className="flex gap-2 mb-4">
            {["Cash", "Card", "UPI", "Bank Transfer"].map((m) => (
              <button
                key={m}
                onClick={() => setPaymentMethod(m)}
                className={`px-4 py-2 rounded ${
                  paymentMethod === m
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            onClick={handlePayment}
            className="w-full bg-blue-600 text-white p-3 rounded"
          >
            $ Process Payment
          </button>
        </div>

        {/* RIGHT - RECENT PAYMENTS */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">Recent Payments</h3>

          {payments.length === 0 ? (
            <p className="text-gray-500">No payments yet...</p>
          ) : (
            <ul className="space-y-3">
              {payments.map((p) => (
                <li
                  key={p.id}
                  className="border p-3 rounded-lg flex justify-between"
                >
                  <div>
                    <p className="font-semibold">{p.student_name}</p>
                    <p className="text-sm text-gray-500">
                      {p.payment_method}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">₹{p.amount}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
}