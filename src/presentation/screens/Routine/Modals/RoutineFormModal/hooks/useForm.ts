import { useState } from "react";

import {
  DEFAULT_ROUTINE_COLOR,
  DEFAULT_ROUTINE_ICON,
} from "@presentation/constants/routineAppearance";

import {
  isRoutineFormValid,
  routineFormErrors,
  RoutineFormState,
} from "../models/routineForm";

// Spec 173 FR 26: the fields of the routine form. The default color and icon are not "touched": they are sent only
// after the user picks one, so the API's own defaults stay the single source.
function useForm() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [coverColor, setCoverColor] = useState<string>();
  const [icon, setIcon] = useState<string>();
  const [triedSave, setTriedSave] = useState(false);

  const state: RoutineFormState = {
    coverColor: coverColor ?? DEFAULT_ROUTINE_COLOR,
    description,
    icon: icon ?? DEFAULT_ROUTINE_ICON,
    name,
  };

  function load(values: RoutineFormState) {
    setName(values.name);
    setDescription(values.description);
    setCoverColor(values.coverColor);
    setIcon(values.icon);
  }

  return {
    coverColor,
    errors: routineFormErrors(state),
    icon,
    isValid: isRoutineFormValid(state),
    load,
    onColorChange: setCoverColor,
    onDescriptionChange: setDescription,
    onIconChange: setIcon,
    onNameChange: setName,
    setTriedSave,
    state,
    triedSave,
  };
}

export default useForm;
