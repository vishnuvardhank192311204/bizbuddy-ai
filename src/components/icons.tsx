export const Logo = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        viewBox="0 0 500 150"
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
        {...props}
    >
        <defs>
            <path
                id="curved-text-path"
                d="M 150, 90 A 100 100 0 0 1 350 90"
                fill="none"
            />
        </defs>
        <text
            fontFamily="cursive, sans-serif"
            fontSize="28"
            textAnchor="middle"
            letterSpacing="4"
        >
            <textPath href="#curved-text-path" startOffset="50%">
                EST. 2012
            </textPath>
        </text>
        <text
            x="250"
            y="125"
            fontFamily="sans-serif"
            fontWeight="bold"
            fontSize="24"
            textAnchor="middle"
            letterSpacing="2"
        >
            AHOBILESHWARA FOOD PRODUCTS
        </text>
    </svg>
)
