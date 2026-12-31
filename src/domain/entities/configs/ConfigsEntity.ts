import { Language, resolveDeviceLanguage } from "./languages";

export enum ThemeMode {
  DARK = "DARK",
  LIGHT = "LIGHT",
  SYSTEM = "SYSTEM",
}

interface IConfigsEntity {
  language: Language;
  themeMode: ThemeMode;
}

class ConfigsEntity {
  language: Language;
  themeMode: ThemeMode;

  constructor(params: IConfigsEntity) {
    this.language = params.language;
    this.themeMode = params.themeMode;
  }

  // The language defaults to the device language (fix 14 FR 7); the infrastructure supplies the device tag.
  static defaultConfigs(deviceLanguageTag?: string): ConfigsEntity {
    return new ConfigsEntity({
      language: resolveDeviceLanguage(deviceLanguageTag),
      themeMode: ThemeMode.SYSTEM,
    });
  }
}

export default ConfigsEntity;
