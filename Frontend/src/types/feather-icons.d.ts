declare module 'feather-icons' {
    interface FeatherIcon {
        toSvg(attrs?: object): string;
        toString(): string;
    }

    interface FeatherStatic {
        icons: { [key: string]: FeatherIcon };
        replace(options?: object): void;
    }

    const feather: FeatherStatic;
    export default feather;
}