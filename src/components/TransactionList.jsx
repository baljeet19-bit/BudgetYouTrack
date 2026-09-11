import React from 'react'

const TransactionList = ({transactions}) => {
  return (
    <div>
        <section className='mt-8'>
            <div className='flex justify-between bg-surface mb-4 p-4'>
                <h2 className='font-bold text-[22px]'>Recent Transactions</h2>
                <button className='font-bold text-medium hover:underline'>View All</button>
            </div>
            <div className='bg-surface rounded-lg overflow-hidden text-brand shadow '>
                {
                    transactions.map((transaction) => (
                        <div key={transaction.id}
                        className='flex items-center justify-between border-b p-4 last: border-b-0'
                        >

                            <div>
                                <h3 className='font-medium'>{transaction.title}</h3>
                                <p className='text-sm text-gray-500'>{transaction.category}</p>
                            </div>

                            <p className={
                            transaction.type === "income"
                            ? "font-semibold text-green-600"
                            : "font-semibold text-red-500"
                            }>
                                {transaction.type === 'income' ? "+" : "-"}₹
                                {transaction.amount}
                            </p>
                        </div>
                        
                    ))
                }
            </div>
        </section>
    </div>
  )
}

export default TransactionList