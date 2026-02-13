-- Create saved_properties table
CREATE TABLE saved_properties (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    address VARCHAR(500) NOT NULL,
    city VARCHAR(100),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    overall_score INTEGER NOT NULL,
    has_dealbreakers BOOLEAN NOT NULL,
    analysis_snapshot JSONB,
    analyzed_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    
    CONSTRAINT fk_saved_properties_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT unique_user_address UNIQUE (user_id, address)
);

-- Create indexes for performance
CREATE INDEX idx_saved_properties_user_created ON saved_properties(user_id, created_at DESC);
CREATE INDEX idx_saved_properties_user_id ON saved_properties(user_id);
