const CommunityType = () => {
    const communityTypes = [
        {
            value: 'public',
            title: 'Public',
            description: 'Anyone can view, post, and comment to this community',
            icon: '🌐'
        },
        {
            value: 'restricted',
            title: 'Restricted',
            description: 'Anyone can view, but only approved users can contribute',
            icon: '🚫'
        },
        {
            value: 'private',
            title: 'Private',
            description: 'Only approved users can view and contribute',
            icon: '🔒'
        }
    ];
    const toggleMature = () => {
        setFormData(prev => ({ ...prev, mature: !prev.mature }));
    };
    return (<div className="space-y-6 p-6">
        <div className="space-y-1">
            <h2 className="text-xl font-semibold">What kind of community is this?</h2>
            <p className="text-sm text-gray-600">
                Decide who can view and contribute in your community. Only public communities show up in search.
            </p>
            <p className="text-sm font-semibold text-red-500">
                Important: Once set, you will need to submit a request to change your community type.
            </p>
        </div>

        <div className="space-y-3">
            {communityTypes.map(type => (
                <label
                    key={type.value}
                    className={`flex items-start gap-4 border rounded-md px-4 py-3 cursor-pointer ${
                        formData.type === type.value
                            ? 'border-blue-600 bg-blue-50'
                            : 'border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => handleTypeChange(type.value)}
                >
                    <input
                        type="radio"
                        name="communityType"
                        className="mt-1"
                        checked={formData.type === type.value}
                        onChange={() => {
                        }}
                    />
                    <div>
                        <p className="font-semibold text-sm">{type.title}</p>
                        <p className="text-xs text-gray-600">{type.description}</p>
                    </div>
                </label>
            ))}
        </div>
        <div className="flex items-center justify-between border-t pt-4">
            <div className="flex items-center gap-3">
                <span className="text-2xl">🔞</span>
                <div>
                    <p className="font-medium text-sm">Mature (18+)</p>
                    <p className="text-xs text-gray-600">Users must be over 18 to view and contribute</p>
                </div>
            </div>
            <button
                onClick={toggleMature}
                className={`w-10 h-6 flex items-center rounded-full p-1 ${
                    formData.mature ? 'bg-blue-600' : 'bg-gray-300'
                }`}
            >
          <span
              className={`h-4 w-4 rounded-full bg-white transform transition ${
                  formData.mature ? 'translate-x-4' : 'translate-x-0'
              }`}
          />
            </button>
        </div>
    </div>)
}