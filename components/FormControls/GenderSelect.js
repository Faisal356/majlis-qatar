import React, {useState} from 'react';
import Image from "next/image";

const GenderSelect = () => {
    const [selected, setSelected] = useState('Man');

    const options = ['Woman', 'Man', 'Non-binary', 'I prefer not to say'];

    return (
        <div className="max-w-md rounded py-2">
            <div className="flex flex-col gap-5">
                {options.map((option) => (
                    <div
                        key={option}
                        onClick={() => setSelected(option)}
                        className={`flex items-center bg-haze justify-between px-4 py-3 cursor-pointer rounded 
              hover:bg-gray-200 transition`}
                    >
                        <span className="text-wenge">{option}</span>
                        {selected === option && (
                            <span className="text-berry font-semibold"><Image src="/images/check.svg" alt="checked" width={25} height={20}/></span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default GenderSelect;
