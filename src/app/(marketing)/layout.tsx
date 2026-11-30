import { Instrument_Serif } from "next/font/google";

// Editorial serif used for accent words on the landing page (`font-display`).
const serif = Instrument_Serif({
    subsets: ["latin"],
    weight: "400",
    style: ["normal", "italic"],
    variable: "--font-serif-display",
});

const Layout = ({ children }: { children: React.ReactNode }) => {
    return <div className={serif.variable}>{children}</div>;
};

export default Layout;
