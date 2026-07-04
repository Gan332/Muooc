export interface Song {
  id: number;
  name: string;
  al: { id: number; name: string; picUrl: string };
  ar: { id: number; name: string }[];
  dt: number;
}

export interface Playlist {
  id: number;
  name: string;
  coverImgUrl: string;
  creator: { nickname: string };
  trackCount: number;
  playCount: number;
  description?: string;
}

export interface LyricLine {
  time: number;
  text: string;
}

export interface User {
  profile: {
    userId: number;
    nickname: string;
    avatarUrl: string;
    backgroundUrl: string;
    signature: string;
    followeds: number;
    follows: number;
    eventCount: number;
  };
  account: {
    id: number;
    userName: string;
  };
}

export interface Comment {
  commentId: number;
  content: string;
  time: number;
  user: {
    userId: number;
    nickname: string;
    avatarUrl: string;
  };
  likedCount: number;
  beReplied?: {
    beRepliedCommentId: number;
    content: string;
    user: { nickname: string };
  }[];
}

export interface Banner {
  pic: string;
  targetId: number;
  targetType: number;
  titleColor: string;
  typeTitle: string;
  url: string | null;
}
