// 経歴。旧サイト（src/components/Feed.astro）の5行をそのまま移した（2026-12-19）
// 足す・直すときは所有者に確認する（_doc/open-questions.md「経歴」）
export interface CareerItem {
  // yyyy-mm
  date: string;
  title: string;
  role?: string;
}

export const career: CareerItem[] = [
  { date: "1991-05", title: "宮崎県で生まれる" },
  { date: "2012-03", title: "九州安達学園 九州デザイナー学院", role: "インテリアデザイン科卒業" },
  { date: "2012-03", title: "建築施工管理会社", role: "現場監督" },
  { date: "2013-03", title: "陸上自衛隊", role: "陸士長 退隊" },
  { date: "2015-04", title: "SES", role: "フロントエンドエンジニア" },
];
