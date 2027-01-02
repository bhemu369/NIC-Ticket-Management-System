import { configureStore } from "@reduxjs/toolkit";
import { workspaceReducer } from "./workspaceSlice.ts";

export function createWorkspaceStore() {
	return configureStore({
		reducer: { workspace: workspaceReducer },
		devTools: false,
	});
}

export type WorkspaceStore = ReturnType<typeof createWorkspaceStore>;
export type RootState = ReturnType<WorkspaceStore["getState"]>;
export type AppDispatch = WorkspaceStore["dispatch"];
