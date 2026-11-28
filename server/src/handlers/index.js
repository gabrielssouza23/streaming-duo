import { handleCreate, handleJoin } from "./room.js";
import { handleState, handleBuffering } from "./playback.js";
import { handleChat } from "./chat.js";

export const handlers = {
  create: handleCreate,
  join: handleJoin,
  chat: handleChat,
  state: handleState,
  buffering: handleBuffering,
};