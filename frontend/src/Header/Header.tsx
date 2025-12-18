import { IconChartAreaLineFilled } from '@tabler/icons-react';
//import { Avatar } from '@mantine/core';
import { IconSettings, IconBell } from '@tabler/icons-react';

const Header = () => {
  return (
    <header className="w-full bg-white dark:bg-slate-800 px-8 py-4 flex justify-between items-center">
      {/* Left Section - Logo and Title */}
      <div className="flex items-center ">
        <IconChartAreaLineFilled width={74} height={42} className="text-azure-950" />
        <h1 className="text-3xl font-semibold text-azure-950">Innvo</h1>
      </div>

      {/* Center Section - Navigation */}
      <nav className="flex gap-9 text-lg font-medium">
        <a href="/" className="text-azure-950 hover:text-azure-600 transition">Home</a>
        <a href="/features" className="text-azure-950 hover:text-azure-600 transition">Features</a>
        <a href="/about-us" className="text-azure-950 hover:text-azure-600 transition">About Us</a>
        <a href="/about-us" className="text-azure-950 hover:text-azure-600 transition">Login</a>

        
      </nav>
      

      {/* Right Section - User Info and Actions */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="text-azure-950 font-semibold">Prasad</span>
        {/*<Avatar src="Avater1.jpg" alt="User avatar" radius="xl" />*/}
        </div>
        <IconSettings stroke={1.5} className="text-azure-950  hover:text-azure-600  bg-slate-300 rounded-full" />
        <IconBell stroke={1.5} className="text-azure-950  hover:text-azure-600 bg-slate-300 rounded-full " />
       
      </div>
    </header>
  );
};

export default Header;
