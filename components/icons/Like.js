const Like = ({height=25,color}) =>{
    return(
        <svg width={height} height={height} viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12.7356 20.6597V4.50293M12.7356 4.50293L18.7944 10.5617M12.7356 4.50293L6.67676 10.5617" stroke={color} strokeWidth="1.5147" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>

    )
}
export default Like;