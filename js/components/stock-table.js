// js/components/stock-table.js
Vue.component("ba-stock-table", {
  template: "#tpl-stock-table",
  data() {
    return {
      loading: true,
      error: "",
      stok: [],
      kategoriList: [],
      upbjjList: [],
      search: "",
      selectedUpbjj: "",
      selectedKategori: "",
      onlyBelowSafety: false,
      onlyZero: false,
      sortBy: "judul",
      sortDir: "asc",
      isEditing: false,
      editingIndex: null,
      form: {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ""
      }
    };
  },

  created() {
    this.load();
  },

  methods: {
    // ---------------- LOCAL STORAGE ----------------
    loadStorage() {
      const raw = localStorage.getItem("stokData");
      if (!raw) return [];
      try { return JSON.parse(raw); }
      catch(e) { return []; }
    },
    saveStorage(data) {
      localStorage.setItem("stokData", JSON.stringify(data));
    },

    // ---------------- LOAD BASE + EXTRA DATA ----------------
    async load() {
      this.loading = true;

      try {
        const data = await ApiService.getData();
        const base = data.stok || []; // <- FIX WAJIB

        // beri flag data bawaan
        const baseWithFlag = base.map(x => ({
          ...x,
          isBase: true
        }));

        const extra = this.loadStorage();

        // langkah 1: override base jika ada di extra
        let merged = baseWithFlag.map(b => {
          const override = extra.find(e => e.kode === b.kode);
          return override ? { ...override, isBase: false } : b;
        });

        // langkah 2: tambahkan data baru (tidak ada di base)
        const extraNew = extra.filter(e => !base.some(b => b.kode === e.kode));
        merged = merged.concat(extraNew.map(e => ({ ...e, isBase: false })));

        this.stok = merged;

        // filter list berdasarkan semua data final
        this.kategoriList = [...new Set(this.stok.map(x => x.kategori))];
        this.upbjjList = data.upbjjList || [];

      } catch(err) {
        this.error = "Gagal memuat data stok!";
      }

      this.loading = false;
    },

    // ---------------- CRUD ----------------
    editItem(index) {
      const item = this.filteredStok[index];
      if (!item) return;
      const idx = this.stok.findIndex(x => x.kode === item.kode);
      if (idx === -1) return;

      this.isEditing = true;
      this.editingIndex = idx;
      this.form = { ...this.stok[idx] };
    },

    confirmDelete(index) {
      const item = this.filteredStok[index];
      if (!item) return;

      if (item.isBase) {
        alert("Data bawaan TIDAK BOLEH dihapus!");
        return;
      }

      this.$root.openModal({
        title: "Hapus Data",
        message: `Hapus ${item.kode} - ${item.judul}?`,
        confirmText: "Hapus",
        cancelText: "Batal",
        onConfirm: () => this.deleteItem(item.kode)
      });
    },

    deleteItem(kode) {
      let extra = this.loadStorage();
      extra = extra.filter(e => e.kode !== kode);
      this.saveStorage(extra);

      this.stok = this.stok.filter(x => x.kode !== kode);
      alert("Data berhasil dihapus!");
    },

    resetForm() {
      this.isEditing = false;
      this.editingIndex = null;
      this.form = {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ""
      };
    },

    submitForm() {
      if (!this.form.kode || !this.form.judul) return;

      let extra = this.loadStorage();

      const baseIndex = this.stok.findIndex(x => x.kode === this.form.kode);

      if (this.isEditing && baseIndex !== -1) {
        // jika data bawaan => jadikan override & simpan ke localStorage
        const ori = this.stok[baseIndex];

        if (ori.isBase) {
          const idx = extra.findIndex(e => e.kode === this.form.kode);

          if (idx !== -1) extra[idx] = { ...this.form };
          else extra.push({ ...this.form });

        } else {
          // jika data tambahan => update langsung
          const idx = extra.findIndex(e => e.kode === this.form.kode);
          extra[idx] = { ...this.form };
        }

      } else {
        // data tambahan baru
        extra.push({ ...this.form });
      }

      this.saveStorage(extra);
      this.resetForm();
      this.load();
    },

    // ---------------- FILTER & SORT ----------------
    resetFilter() {
      this.search = "";
      this.selectedUpbjj = "";
      this.selectedKategori = "";
      this.onlyBelowSafety = false;
      this.onlyZero = false;
    },

    toggleSortDir() {
      this.sortDir = this.sortDir === "asc" ? "desc" : "asc";
    }
  },

  computed: {
    filteredStok() {
      let list = [...this.stok];

      const s = this.search.toLowerCase().trim();
      if (s) list = list.filter(x =>
        x.kode.toLowerCase().includes(s) ||
        x.judul.toLowerCase().includes(s)
      );

      if (this.selectedUpbjj)
        list = list.filter(x => x.upbjj === this.selectedUpbjj);

      if (this.selectedKategori)
        list = list.filter(x => x.kategori === this.selectedKategori);

      if (this.onlyZero)
        list = list.filter(x => x.qty === 0);

      if (this.onlyBelowSafety)
        list = list.filter(x => x.qty < x.safety);

      list.sort((a,b) => {
        const A = a[this.sortBy];
        const B = b[this.sortBy];
        return this.sortDir === "asc" ? A > B ? 1 : -1 : A < B ? 1 : -1;
      });

      return list;
    }
  },

  filters: {
    currency(v) {
      if (!v) return "Rp0";
      return "Rp" + v.toLocaleString("id-ID");
    },
    stokUnit(v) {
      return v + " pcs";
    }
  }
});
