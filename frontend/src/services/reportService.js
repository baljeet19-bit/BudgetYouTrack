import api from "../api/axiosInstance.js";
import { downloadFile } from "../utils/downloadFile.js";

export async function getReport(month, signal) {
  const params = { month };
  const [monthly, categoryWise] = await Promise.all([
    api.get("/reports/monthly", { params, signal }),
    api.get("/reports/category-wise", { params, signal }),
  ]);
  return {
    monthly: monthly.data.data,
    categories: categoryWise.data.data.map(({ category, totalAmount }) => ({
      name: category,
      value: Number(totalAmount),
    })),
  };
}

export async function downloadReport(month) {
  const { data } = await api.get("/reports/export", {
    params: { month },
    responseType: "blob",
  });
  downloadFile(data, `report-${month}.csv`);
}
