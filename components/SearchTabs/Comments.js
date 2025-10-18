import Comment from "../comments/Comment";

const Comments = ({comments,searchComment}) => {
    return (
        <div className="space-y-8">
            {comments?.length > 0 && comments?.map((item, i) => (
                <Comment key={i} postImg={false} comment={item} searchComment={searchComment}/>
            ))}
        </div>
    );
};

export default Comments;
