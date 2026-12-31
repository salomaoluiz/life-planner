import { Language } from "@domain/entities/configs/languages";

interface IUserProfileEntity {
  email: string;
  id: string;
  // Fix 14: language chosen by the user on the server. `null` = never chosen; `undefined` = not known.
  language?: Language | null;
  name: string;
  photoUrl?: string;
}

class UserProfileEntity {
  email: string;
  id: string;
  language?: Language | null;
  name: string;
  photoUrl?: string;

  constructor(props: IUserProfileEntity) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.language = props.language;
    this.photoUrl = props.photoUrl;
  }
}

export default UserProfileEntity;
