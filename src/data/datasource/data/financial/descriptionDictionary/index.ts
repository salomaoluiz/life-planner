import api from "./api";
import { deleteStored, readStored, writeStored } from "./storage";

export default function financialDescriptionDictionaryDatasource() {
  return { ...api, deleteStored, readStored, writeStored };
}
