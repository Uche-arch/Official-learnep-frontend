// Allow importing any CSS/SCSS file
declare module "*.css";
declare module "*.scss";

// If you use images, you can also add:
declare module "*.png";
declare module "*.jpg";
declare module "*.jpeg";
declare module "*.gif";
declare module "*.svg" {
  const content: React.FunctionComponent<React.SVGAttributes<SVGElement>>;
  export default content;
}
