import { createSlice } from "@reduxjs/toolkit";
import { updateBusinessProfile } from "../Services/BusinessProfile";

const BusinessProfileSlice = createSlice({
  name: "BusinessProfile",
  initialState: {},
  reducers: {
    changeProfile: (state, action) => {
      state = updateBusinessProfile(action.payload);
      return action.payload;
    },
    setProfile: (state, action) => {
      state = action.payload;
      return state;
    },
  },
});

export const { changeProfile, setProfile } = BusinessProfileSlice.actions;
export default BusinessProfileSlice.reducer;
