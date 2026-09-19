import React from "react";

const TransactionList = ({
  transactions,
  onDeleteTransaction,
  onEditTransaction,
}) => {
  return (
    <div>
      <section className="mt-8">
        <div className="flex justify-between bg-surface mb-4 p-4">
          <h2 className="font-bold text-[22px]">Recent Transactions</h2>
          <button className="font-bold text-medium hover:underline">
            View All
          </button>
        </div>
        <div className="bg-surface rounded-lg overflow-hidden text-brand shadow ">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between border-b p-4 last: border-b-0"
            >
              <div>
                <h3 className="font-medium">{transaction.title}</h3>
                <p className="text-sm text-gray-500">{transaction.category}</p>
              </div>

              <p
                className={
                  transaction.type === "income"
                    ? "font-semibold text-green-600"
                    : "font-semibold text-red-500"
                }
              >
                {transaction.type === "income" ? "+" : "-"}₹{transaction.amount}
              </p>

              <button
                onClick={() => onDeleteTransaction(transaction.id)}
                className="text-red-500 hover:text-red-700"
                title="Delete Transaction"
              >
                <i className="fa-solid fa-trash"></i>
              </button>

              <button
                onClick={() => onEditTransaction(transaction)}
                className="text-rose-500 hover:text-red-700"
                title="Edit Transaction"
              >
                <i className="fa-solid fa-pen"></i>
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default TransactionList;
