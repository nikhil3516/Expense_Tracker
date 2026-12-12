/**
 * Displays total income, expenses, and net balance for the given transactions.
 */
function Summary({ transactions }) {
  const sumByType = (transactionType) =>
    transactions
      .filter((t) => t.type === transactionType)
      .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = sumByType("income");
  const totalExpenses = sumByType("expense");
  const balance = totalIncome - totalExpenses;

  const cards = [
    { label: "Income", amount: totalIncome, className: "income-amount" },
    { label: "Expenses", amount: totalExpenses, className: "expense-amount" },
    { label: "Balance", amount: balance, className: "balance-amount" },
  ];

  return (
    <div className="summary">
      {cards.map(({ label, amount, className }) => (
        <div key={label} className="summary-card">
          <h3>{label}</h3>
          <p className={className}>${amount}</p>
        </div>
      ))}
    </div>
  );
}

export default Summary;
