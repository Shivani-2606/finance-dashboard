import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, LineChart, Line, XAxis, YAxis } from "recharts";

export default function App() {
  const [role, setRole] = useState("admin");

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("transactions");
    return saved
      ? JSON.parse(saved)
      : [
          { id: 1, date: "2026-04-01", amount: 5000, category: "Salary", type: "income" },
          { id: 2, date: "2026-04-02", amount: 200, category: "Food", type: "expense" },
        ];
  });

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  const income = transactions.filter(t => t.type === "income").reduce((a,b)=>a+b.amount,0);
  const expense = transactions.filter(t => t.type === "expense").reduce((a,b)=>a+b.amount,0);
  const balance = income - expense;

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ amount: "", category: "", type: "expense" });

  const filtered = transactions.filter(t =>
    t.category.toLowerCase().includes(search.toLowerCase()) ||
    t.type.toLowerCase().includes(search.toLowerCase()) ||
    t.date.includes(search)
  );

  const addTransaction = () => {
    if (!form.amount || !form.category) {
      alert("Fill all fields");
      return;
    }

    const newAmount = Number(form.amount);

    if (form.type === "expense" && newAmount > balance) {
      alert("Not enough balance!");
      return;
    }

    setTransactions([
      ...transactions,
      {
        ...form,
        id: Date.now(),
        date: new Date().toISOString().split("T")[0],
        amount: newAmount,
      },
    ]);

    setForm({ amount: "", category: "", type: "expense" });
    setShowModal(false);
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const pieData = Object.values(
    transactions.reduce((acc, t) => {
      if (t.type === "expense") {
        acc[t.category] = acc[t.category] || { name: t.category, value: 0 };
        acc[t.category].value += t.amount;
      }
      return acc;
    }, {})
  );

  return (
    <div className="container">

      {/* Sidebar */}
      <div className="sidebar">
        <h2>Dashboard</h2>
        <p>Overview</p>
        <p>Transactions</p>
        <p>Insights</p>
      </div>

      {/* Main */}
      <div className="main">

        {/* Header */}
        <div className="top">
          <h1>💰 Finance Dashboard</h1>
          <select value={role} onChange={(e)=>setRole(e.target.value)}>
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Cards */}
        <div className="cards">
          <Card title="Balance" value={balance} />
          <Card title="Income" value={income} />
          <Card title="Expense" value={expense} />
        </div>

        {/* Charts */}
        <div className="charts">

          <div className="chart-box">
            <h2>Spending Breakdown</h2>
            <PieChart width={300} height={200}>
              <Pie data={pieData} dataKey="value" outerRadius={80}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={["#6366f1","#22c55e","#ef4444"][i%3]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </div>

          <div className="chart-box">
            <h2>Trend</h2>
            <LineChart width={300} height={200} data={transactions}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="amount" stroke="#6366f1" />
            </LineChart>
          </div>

        </div>

        {/* Insight */}
        <div className="table-box">
          Top Category: {getTopCategory(transactions)} | {balance >= 0 ? "Healthy balance" : "Check spending"}
        </div>

        {/* Transactions */}
        <div className="table-box">

          <div style={{display:"flex", justifyContent:"space-between"}}>
            <input
              value={search}
              onChange={(e)=>setSearch(e.target.value)}
              placeholder="Search..."
            />

            {role==="admin" && (
              <button className="add-btn" onClick={()=>setShowModal(true)}>
                + Add Expense
              </button>
            )}
          </div>

          <table>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id}>
                  <td>{t.date}</td>
                  <td>₹{t.amount}</td>
                  <td>{t.category}</td>
                  <td>{t.type}</td>
                  {role==="admin" && (
                    <td>
                      <button onClick={()=>deleteTransaction(t.id)}>Delete</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal */}
        {showModal && (
  <div className="modal">
    <div className="modal-content">
      
      <h2>Add Transaction</h2>

      <input
        placeholder="Enter Amount"
        value={form.amount}
        onChange={(e)=>setForm({...form,amount:e.target.value})}
      />

      <input
        placeholder="Enter Category"
        value={form.category}
        onChange={(e)=>setForm({...form,category:e.target.value})}
      />

      <select
        value={form.type}
        onChange={(e)=>setForm({...form,type:e.target.value})}
      >
        <option value="expense">Expense</option>
        <option value="income">Income</option>
      </select>

      <div className="modal-buttons">
        <button className="add-btn" onClick={addTransaction}>
          Add
        </button>

        <button className="cancel-btn" onClick={()=>setShowModal(false)}>
          Cancel
        </button>
      </div>

    </div>
  </div>
  )}

      </div>
    </div>
  );
}

/* Card Component */
function Card({ title, value }) {
  return (
    <div className="card">
      <p>{title}</p>
      <h2>₹{value}</h2>
    </div>
  );
}

/* Insight Function */
function getTopCategory(data){
  const map={};
  data.forEach(t=>{
    if(t.type==="expense"){
      map[t.category]=(map[t.category]||0)+t.amount;
    }
  });
  const keys=Object.keys(map);
  return keys.length?keys.reduce((a,b)=>map[a]>map[b]?a:b):"N/A";
}