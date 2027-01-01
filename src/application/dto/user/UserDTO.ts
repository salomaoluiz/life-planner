import { Language } from "@domain/entities/configs/languages";
import UserProfileEntity from "@domain/entities/user/UserProfileEntity";

export interface IUserDTO {
  email: string;
  id: string;
  language?: Language | null;
  name: string;
  photoUrl?: string;
}

class UserDTO {
  static USER_ID_MISSING = "USER_ID_MISSING" as const;

  email: string;
  id: string;
  language?: Language | null;
  name: string;

  photoUrl?: string;

  constructor(props: IUserDTO) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.language = props.language;
    this.photoUrl = props.photoUrl;
  }

  static fromEntity(userEntity: UserProfileEntity) {
    return new UserDTO({
      email: userEntity.email,
      id: userEntity.id,
      language: userEntity.language,
      name: userEntity.name,
      photoUrl: userEntity.photoUrl,
    });
  }
}

export default UserDTO;
