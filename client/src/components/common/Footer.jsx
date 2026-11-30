const Footer = () => (
  <footer className="bg-brand py-8 text-center text-sm text-white">
    <p className="font-semibold">HandyMate</p>
    <p className="mt-1 text-white/70">A helping hand, whenever you need one.</p>
    <p className="mt-4 text-white/50">
      © {new Date().getFullYear()} HandyMate. All rights reserved.
    </p>
  </footer>
);

export default Footer;
