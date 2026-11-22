/** be/app/schemas/mon_an.py: DanhMucAdminOut */
export interface DanhMucAdminOut {
  idDanhMucMonAn: string
  tenDanhMuc: string
  moTa: string | null
  soMon: number // số món thuộc danh mục; > 0 thì không xóa được
  ngayTao: string
  ngayCapNhat: string
}

/** be/app/schemas/mon_an.py: TaoDanhMuc / CapNhatDanhMuc */
export interface DanhMucInput {
  tenDanhMuc: string
  moTa: string | null
}
