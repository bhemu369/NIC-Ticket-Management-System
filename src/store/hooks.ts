import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

export const useWorkspaceDispatch = useDispatch.withTypes<AppDispatch>();
export const useWorkspaceSelector = useSelector.withTypes<RootState>();
