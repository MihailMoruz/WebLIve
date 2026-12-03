import React, { createContext, useContext, useReducer } from "react";

const WorkshopStateContext = createContext(null);
const WorkshopDispatchContext = createContext(null);

function createInitialState(initialState) {
  return {
    track: initialState?.track ?? "all",
    savedIds: Array.from(new Set(initialState?.savedIds ?? [])),
  };
}

export function workshopReducer(state, action) {
  switch (action?.type) {
    case "track/selected":
      return {
        ...state,
        track: action.track,
      };
    case "session/toggled": {
      const exists = state.savedIds.includes(action.id);
      const savedIds = exists
        ? state.savedIds.filter((id) => id !== action.id)
        : [...state.savedIds, action.id];
      return {
        ...state,
        savedIds,
      };
    }
    case "saved/cleared":
      return {
        ...state,
        savedIds: [],
      };
    default:
      throw new Error(`Acțiune neacceptată a atelierului: ${action?.type}`);
  }
}

export function WorkshopProvider({ children, initialState }) {
  const [state, dispatch] = useReducer(
    workshopReducer,
    initialState,
    createInitialState
  );

  return (
    <WorkshopStateContext.Provider value={state}>
      <WorkshopDispatchContext.Provider value={dispatch}>
        {children}
      </WorkshopDispatchContext.Provider>
    </WorkshopStateContext.Provider>
  );
}

export function useWorkshopState() {
  const state = useContext(WorkshopStateContext);
  if (state === null) {
    throw new Error(
      "useWorkshopState trebuie folosit în interiorul WorkshopProvider"
    );
  }
  return state;
}

export function useWorkshopDispatch() {
  const dispatch = useContext(WorkshopDispatchContext);
  if (dispatch === null) {
    throw new Error(
      "useWorkshopDispatch trebuie folosit în interiorul WorkshopProvider"
    );
  }
  return dispatch;
}
