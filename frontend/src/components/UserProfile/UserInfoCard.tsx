import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getBusinessProfile } from "../../Services/BusinessProfile";
import { setProfile } from "../../Slices/BusinessProfileSlice";

export default function UserInfoCard() {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.user); // Assuming user data is static or fetched elsewhere
  const profile = useSelector((state: any) => state.BusinessProfile); // Replace with your actual Redux state
  const [loading, setLoading] = useState(true);

  // Fetch profile data from the database
  useEffect(() => {
    getBusinessProfile(user.profileid)
      .then((data: any) => {
        dispatch(setProfile(data));
        setLoading(false);
      })
      .catch((error: any) => {
        console.log(error);
        setLoading(false);
      });
  }, [dispatch, user.profileid]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">
            Personal Information
          </h4>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                User Name
              </p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                {user.name}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                Email address
              </p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                {profile.businessEmail || "N/A"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                Phone
              </p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                {profile.businessPhone || "N/A"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                Bio
              </p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                {user.accountType || "N/A"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
