// 六语内页波 R-D1 接样列表/共享取值词（receipts.* / receipt.retest.*）。
// 方案 A zh-CN 本仓化两键（angular 弹窗既有字面量，lab-vue R-D1 同例）：
//   deleteTitle=删除接样（react 正典「删除确认」）、
//   deleteConfirm=确认删除接样单 {code}？（react 正典「确定删除接样「{code}」？」）；
// 其余五语保持正典。

const zhCN = {
  "receipts.title": "接样管理",
  "receipts.new": "新建接样",
  "receipts.submitted": "已提交",
  "receipts.saveFailed": "保存失败：{message}",
  "receipts.deleteFailed": "删除失败：{message}",
  // 本仓化：angular 删除确认弹窗标题是「删除接样」
  "receipts.deleteTitle": "删除接样",
  // 本仓化：angular 弹窗正文是「确认删除接样单 {code}？」
  "receipts.deleteConfirm": "确认删除接样单 {code}？其下样品与检测记录将一并删除。",
  "receipts.sampleSource.construction": "施工送检",
  "receipts.sampleSource.site": "现场抽样",
  "receipts.sampleSource.supervision": "监督抽查",
  "receipts.testCategory.entrust": "委托检验",
  "receipts.testCategory.witness": "见证取样",
  "receipts.testCategory.supervision": "监督抽查",
  "receipt.retest.none": "无",
  "receipt.retest.double": "双倍复验",
  "receipt.retest.original": "原样复验",
  "receipts.contractsLoadFailed": "合同列表加载失败：{message}",
} as const;

type K = keyof typeof zhCN;

const zhTW: Record<K, string> = {
  "receipts.title": "接樣管理",
  "receipts.new": "新建接樣",
  "receipts.submitted": "已提交",
  "receipts.saveFailed": "儲存失敗：{message}",
  "receipts.deleteFailed": "刪除失敗：{message}",
  "receipts.deleteTitle": "刪除確認",
  "receipts.deleteConfirm": "確定刪除接樣「{code}」？其下樣品與檢測記錄將一併刪除。",
  "receipts.sampleSource.construction": "施工送檢",
  "receipts.sampleSource.site": "現場抽樣",
  "receipts.sampleSource.supervision": "監督抽查",
  "receipts.testCategory.entrust": "委託檢驗",
  "receipts.testCategory.witness": "見證取樣",
  "receipts.testCategory.supervision": "監督抽查",
  "receipt.retest.none": "無",
  "receipt.retest.double": "雙倍複驗",
  "receipt.retest.original": "原樣複驗",
  "receipts.contractsLoadFailed": "合約列表載入失敗：{message}",
};

const en: Record<K, string> = {
  "receipts.title": "Receipt Management",
  "receipts.new": "New Receipt",
  "receipts.submitted": "Submitted",
  "receipts.saveFailed": "Save failed: {message}",
  "receipts.deleteFailed": "Delete failed: {message}",
  "receipts.deleteTitle": "Confirm Deletion",
  "receipts.deleteConfirm":
    'Delete receipt "{code}"? Its samples and test records will also be deleted.',
  "receipts.sampleSource.construction": "Construction Submission",
  "receipts.sampleSource.site": "On-site Sampling",
  "receipts.sampleSource.supervision": "Regulatory Sampling",
  "receipts.testCategory.entrust": "Entrusted Testing",
  "receipts.testCategory.witness": "Witnessed Sampling",
  "receipts.testCategory.supervision": "Regulatory Inspection",
  "receipt.retest.none": "None",
  "receipt.retest.double": "Double Retest",
  "receipt.retest.original": "Original Retest",
  "receipts.contractsLoadFailed": "Failed to load contracts: {message}",
};

const ja: Record<K, string> = {
  "receipts.title": "受付管理",
  "receipts.new": "新規受付",
  "receipts.submitted": "送信済み",
  "receipts.saveFailed": "保存に失敗しました：{message}",
  "receipts.deleteFailed": "削除に失敗しました：{message}",
  "receipts.deleteTitle": "削除の確認",
  "receipts.deleteConfirm":
    "受付「{code}」を削除しますか？配下のサンプルと試験記録も削除されます。",
  "receipts.sampleSource.construction": "施工持込",
  "receipts.sampleSource.site": "現場サンプリング",
  "receipts.sampleSource.supervision": "監督抽查",
  "receipts.testCategory.entrust": "委託試験",
  "receipts.testCategory.witness": "立会サンプリング",
  "receipts.testCategory.supervision": "監督検査",
  "receipt.retest.none": "なし",
  "receipt.retest.double": "2倍再試験",
  "receipt.retest.original": "原試料再試験",
  "receipts.contractsLoadFailed": "契約一覧の読み込みに失敗しました：{message}",
};

const de: Record<K, string> = {
  "receipts.title": "Probenannahme",
  "receipts.new": "Neue Annahme",
  "receipts.submitted": "Eingereicht",
  "receipts.saveFailed": "Speichern fehlgeschlagen: {message}",
  "receipts.deleteFailed": "Löschen fehlgeschlagen: {message}",
  "receipts.deleteTitle": "Löschen bestätigen",
  "receipts.deleteConfirm":
    "Annahme „{code}“ löschen? Zugehörige Proben und Prüfprotokolle werden ebenfalls gelöscht.",
  "receipts.sampleSource.construction": "Baustellenlieferung",
  "receipts.sampleSource.site": "Probenahme vor Ort",
  "receipts.sampleSource.supervision": "Kontrollprobenahme",
  "receipts.testCategory.entrust": "Auftragsprüfung",
  "receipts.testCategory.witness": "Bezeugte Probenahme",
  "receipts.testCategory.supervision": "Aufsichtsprüfung",
  "receipt.retest.none": "Keine",
  "receipt.retest.double": "Doppelte Nachprüfung",
  "receipt.retest.original": "Nachprüfung mit Originalprobe",
  "receipts.contractsLoadFailed": "Vertragsliste konnte nicht geladen werden: {message}",
};

const es: Record<K, string> = {
  "receipts.title": "Gestión de recepción",
  "receipts.new": "Nueva recepción",
  "receipts.submitted": "Enviado",
  "receipts.saveFailed": "Error al guardar: {message}",
  "receipts.deleteFailed": "Error al eliminar: {message}",
  "receipts.deleteTitle": "Confirmar eliminación",
  "receipts.deleteConfirm":
    '¿Eliminar la recepción "{code}"? También se eliminarán sus muestras y registros de prueba.',
  "receipts.sampleSource.construction": "Envío de obra",
  "receipts.sampleSource.site": "Muestreo in situ",
  "receipts.sampleSource.supervision": "Inspección aleatoria",
  "receipts.testCategory.entrust": "Ensayo por encargo",
  "receipts.testCategory.witness": "Muestreo testigo",
  "receipts.testCategory.supervision": "Inspección regulatoria",
  "receipt.retest.none": "Ninguno",
  "receipt.retest.double": "Repetición doble",
  "receipt.retest.original": "Repetición original",
  "receipts.contractsLoadFailed": "Error al cargar los contratos: {message}",
};

export const RECEIPT_LIST_MESSAGES = {
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  en,
  ja,
  de,
  es,
} as const;
