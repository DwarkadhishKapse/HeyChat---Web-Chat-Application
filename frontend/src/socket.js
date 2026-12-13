import { io } from "socket.io-client";
import { serverUrl } from "./api/axios";

export default io(serverUrl, {
  autoConnect: false,
  auth: (done) => done({ token: localStorage.getItem("token") }),
});
