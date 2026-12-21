import CollegeProjectModal from "@/components/tools/college-project-modal";

export default function ToolsLayout({ children }) {
  return (
    <>
      {children}
      <CollegeProjectModal />
    </>
  );
}
