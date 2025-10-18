import CommunityCard from "@/components/cards/CommunityCard";


const Communities = ({communities}) => {
    return (
        <div className="space-y-6 p-4">
            {communities?.length > 0 && communities?.map((item, i) => (
                <CommunityCard hide={true} item={item} my={true}/>
            ))}
        </div>
    );
};

export default Communities;
