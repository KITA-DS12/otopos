export type Reply = {
  comment: string;
  createdAt: string; // ISO 8601
};

export type Submission = {
  id: string;
  boxId: string;
  trackId: string;
  trackName: string;
  artistName: string;
  artworkUrl: string;
  previewUrl: string;
  trackViewUrl: string;
  comment: string;
  nickname: string;
  createdAt: string; // ISO 8601
  reply: Reply | null;
};

export type Box = {
  id: string;
  title: string;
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
