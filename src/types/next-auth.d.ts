import { DefaultUser } from "next-auth";

declare module "next-auth" {
  interface User extends DefaultUser {
    id?: string; // make id optional
  }
  interface Session {
    user: User;
  }
}
