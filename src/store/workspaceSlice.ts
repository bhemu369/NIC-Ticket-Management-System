import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type CommandStatus = "idle" | "submitting" | "checking" | "uncertain" | "accessLost";

const workspaceSlice = createSlice({
	name: "workspace",
	initialState: { commandStatus: "idle" as CommandStatus },
	reducers: {
		commandStatusChanged(state, action: PayloadAction<CommandStatus>) {
			state.commandStatus = action.payload;
		},
	},
});

export const { commandStatusChanged } = workspaceSlice.actions;
export const workspaceReducer = workspaceSlice.reducer;
