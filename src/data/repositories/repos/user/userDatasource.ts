import UserModel from "@data/models/user/UserModel";
import { Language } from "@domain/entities/configs/languages";

export interface UserDatasource {
  deleteAccount: (email: string) => Promise<void>;
  getUser: () => Promise<UserModel>;
  getUserById: (id: string) => Promise<undefined | UserModel>;
  updateLanguage: (language: Language) => Promise<UserModel>;
}
