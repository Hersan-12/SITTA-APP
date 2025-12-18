// js/services/api.js
const ApiService = {
  async getData() {
    const res = await fetch("./data/dataBahanAjar.json");
    if (!res.ok) throw new Error("Gagal memuat data JSON");
    return res.json();
  },
};
