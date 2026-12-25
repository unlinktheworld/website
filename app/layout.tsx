import "./globals.css";
import {biz} from "@/lib/data";
const title=`${biz.name} ${biz.sub}`, description="Hair styling, color, bridal and professional makeup.";
export const metadata={title,description,openGraph:{title,description,type:"website"}};
export default function Layout({children}:{children:React.ReactNode}){
return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz@6..96&family=Jost:wght@300;400;500&display=swap"/></head>
<body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"BeautySalon",name:title})}}/></body></html>}
