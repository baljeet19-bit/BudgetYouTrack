const categories = ["Food", "Housing", "Transport", "Shopping", "Salary", "Work", "Other"].map(
  (name) => ({ id: `category-${name.toLowerCase()}`, name }),
);

export default categories;
