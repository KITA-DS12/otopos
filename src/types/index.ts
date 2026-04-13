export type Reply = {
  comment: string;
  createdAt: string; // ISO 8601
};

// Firestore に保存するデータ（iTunes メタデータは持たない）
export type StoredSubmission = {
  id: string;
  boxId: string;
  trackId: string;
  trackName: string;
  artistName: string;
  comment: string;
  nickname: string;
  createdAt: string; // ISO 8601
  reply: Reply | null;
};

// iTunes Lookup API で取得するメタデータとマージした表示用の型
export type Submission = StoredSubmission & {
  artworkUrl: string;
  previewUrl: string;
  trackViewUrl: string;
};

export type Box = {
  id: string;
  title: string;
  ownerName: string;
  createdAt: string; // ISO 8601
};

// iTunes Search API レスポンスの楽曲情報
export type ItunesTrack = {
  trackId: number;
  trackName: string;
  artistName: string;
  artworkUrl100: string;
  previewUrl: string;
  trackViewUrl: string;
  collectionName: string;
};
