

const Header = () => {
    return (
        <header className="flex items-center justify-between px-8 py-4 w-full fixed top-0 left-0 bg-[#0B0B15]/80 backdrop-blur-sm z-50  border-b border-white/5">
            <div className="flex items-center gap-2">
                {/* Logo placeholder or similar if needed, keeping it simple as per image */}
            </div>

            <nav className="hidden md:flex items-center gap-8">
                <a href="#" className="text-gray-300 hover:text-white font-medium transition-colors">Home</a>
                <a href="#" className="text-gray-300 hover:text-white font-medium transition-colors">Q&A</a>
                <a href="#" className="text-gray-300 hover:text-white font-medium transition-colors">Use Cases</a>
                <a href="#" className="text-gray-300 hover:text-white font-medium transition-colors">Pricing</a>
                <a href="#" className="text-gray-300 hover:text-white font-medium transition-colors">Rooms</a>
            </nav>

            <div className="flex items-center gap-4">
                <button className="text-gray-300 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                    </svg>
                </button>
                <button className="text-gray-300 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </button>
                <button className="text-gray-300 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12h-12.5" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 12v5a2 2 0 002 2h7a2 2 0 002-2v-5z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 12V7a2 2 0 012-2h7a2 2 0 012 2v5" />
                    </svg>
                </button>
            </div>
        </header>
    );
};

export default Header;
