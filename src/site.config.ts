// サイトと持ち主の情報。名前・肩書き・経歴・リンクなどはここだけを直せば、サイト全体に反映される
// - ここに画像の import は書かない（astro.config.mjs からも読むため）。アバターは src/images/ のファイル名で指定する
// - 背景の地球（経歴のページ）の始点と終点も、ここで決める

export const site = {
  /** サイトの名前。ヘッダーの [ ] の中、ページのタイトル、ヒーローのウィンドウの題に出る */
  name: "techpanda",
  /** 公開する URL（末尾の / なし） */
  url: "https://techpanda.netlify.app",
  /** 検索結果やリンクの共有で出る、サイトの説明 */
  description: "フロントエンドエンジニア Koki Miyakubo のポートフォリオ。備忘録・作品・経歴。",
  /** 検索エンジンに載せないなら true（全ページに noindex を付ける） */
  noindex: true,
};

export const profile = {
  /** 表示する名前 */
  name: "Koki Miyakubo",
  /** ヒーローのコードの変数名・ファイル名（koki.ts）・プロンプトのユーザー名に使う。英小文字と数字 */
  handle: "koki",
  /** 肩書き（英語。ヒーローと経歴のページに出る） */
  role: "Frontend Engineer",
  /** 住んでいる所（英語。「@ Tokyo」の形で出る） */
  location: "Tokyo",
  /** 仕事の内容（ヒーローのコードの work に出る） */
  work: "SES / Web制作",
  /** エンジニアを始めた年（ヒーローのコードの since に出る） */
  since: 2015,
  /** 自己紹介の文（ヒーローの出力に出る） */
  bio: "都内在住のフロントエンドエンジニアです。現在はSESとして主にWeb制作に携わっています。",
  /** アバターの画像。src/images/ に置いたファイルの名前 */
  avatar: "img-avatar-illust.png",
};

export const links = {
  /** フッターの「GitHub」 */
  github: "https://github.com/itsukichan",
  /** フッターの「ソースコード」。無ければ空の文字列にすると出ない */
  source: "https://github.com/itsukichan/techpanda",
};

export interface CareerItem {
  /** yyyy-mm */
  date: string;
  title: string;
  role?: string;
}

/** 経歴。古い順に書く（経歴のページでは新しい順に並べ替えて出す） */
export const career: CareerItem[] = [
  { date: "1991-05", title: "宮崎県で生まれる" },
  { date: "2012-03", title: "九州安達学園 九州デザイナー学院", role: "インテリアデザイン科卒業" },
  { date: "2012-03", title: "建築施工管理会社", role: "現場監督" },
  { date: "2013-03", title: "陸上自衛隊", role: "陸士長 退隊" },
  { date: "2015-04", title: "SES", role: "フロントエンドエンジニア" },
];

/**
 * 背景の地球で、足跡が歩く道の始点と終点。経度・緯度は度（東経・北緯が正）。label は地図に出る文字（英数字）
 * 寄ったときに映るのは日本のあたりだけなので、日本の外の地点にするなら src/scripts/bg/globe.ts の JAPAN と ZOOM_MAX も直す
 */
export const journey = {
  from: { lon: 131.42, lat: 31.91, label: "miyazaki 1991" },
  to: { lon: 139.69, lat: 35.69, label: "tokyo now" },
};
